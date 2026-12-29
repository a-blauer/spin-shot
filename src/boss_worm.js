// (NOTES 492) The Great Rootworm, out in the open. In Copperdeep it was under the floor; in the geode at the end of Glimmer Caves there is nothing but
// rock to go under, and so he is all there to be seen: his neck up like a cobra's, and the rest of him lying along the way he has come, in humps that
// you can run under. He is never still. He goes round you, and what he does next depends on where you are:
//   He snaps at the place you stand on. He spits crystal, that stands where it lands. He runs a ring round you, and bites into the middle of it. He
//   opens his mouth and draws in all that is before him, and has the horde to eat. His tail comes round if you go near it. And he goes out through one
//   wall, round behind it, and in through another.
// His throat is soft, when it is open. The light hurts him. He does not lose his balance over any of it.
//
// E.pos is the place on the floor where his neck comes up. Every machine lays the rest of him along where that has been (Rootworm.frame); the host says
// where it goes (glide), by itself or along a way laid out for it (E.wm.way).
import * as THREE from 'three';
import { frandRange } from './data.js';
import { addBlight, madeHere } from './blight.js';
import { V3, clamp, lerp, flat, facing, near, blow, nextGid, AMBER, fresh } from './bosskit.js';
import { follow } from './alive.js';
import { WormBody, WR, STEP } from './wormbody.js';

const TAU = Math.PI * 2, UP = V3(0, 1, 0), M4 = () => new THREE.Matrix4(), ez = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, sm = (a, b, x) => ez((x - a) / (b - a)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
export const SC = 0.74, RAD = WR * SC * 0.94, REP = 2, RINGS = 20, LEN = STEP * SC * (RINGS + 0.7);   // his size here, half as thick as that, and how long he is behind his head
const GAP = 26, NP = Math.ceil(LEN / GAP) + 10, NECK = 34, LAM = 1120, HUMP = 330, TAIL = 1150, ICE = [0.86, 0.95, 1];
// how thick he still is at ring i (tools/blender/beh_worm.py `rad`)
const TH = [[15.4, 1], [16.4, 0.95], [17.4, 0.84], [18.4, 0.68], [19.3, 0.47], [20.1, 0.25]], thick = (i) => { if (i <= TH[0][0]) return 1; for (let k = 1; k < TH.length; k++) if (i <= TH[k][0]) return lerp(TH[k - 1][1], TH[k][1], (i - TH[k - 1][0]) / (TH[k][0] - TH[k - 1][0])); return 0.25; };

// ------------------------------------------------------------------ where he can be hit: a barrel to every ring, his skull, and what is between his jaws
const barrel = (r0, r1, l, z) => { const g = new THREE.CylinderGeometry(r0, r1, l, 10, 1); g.rotateX(Math.PI / 2); g.translate(0, 0, z); return g; };
export function wormShape() { const L = [{ role: 'Head', at: [0, 0, 0], geos: [barrel(110, 232, 470, 90)] }, { role: 'Neck', at: [0, 0, 0], geos: [new THREE.SphereGeometry(135, 10, 7).translate(0, -50, 250)] }]; for (let i = 0; i < RINGS; i++) L.push({ role: i === 2 ? 'Body' : 'Ring' + i, at: [0, 0, 0], geos: [barrel(238 * thick(i), 238 * thick(i + 0.5), 246, 0)] }); addBlight('B_Rootworm', { height: 220, beast: false, lean: 0, reach: 1, parts: L }); }
madeHere('B_Rootworm', wormShape);

const _i = M4(), _w = M4(), _a = V3(), _b = V3(), _c = V3();
export class Rootworm {
  constructor(B) {
    this.B = B; this.isWorm = true; this.cur = { rt: [0, 0, 0] }; this.turn = 0.42; this.span = 5200; this.n = ''; this.t = 0; this.r = 0; this.mix = 1; this.tr = []; this.u = 0; this.sp = 0; this.bs = V3(); this.bf = V3(0, 0, 1);
    this.hl = V3(0, 560, 340); this.hf = V3(0, 0, 1); this.op = 0.05; this.out = 0; this.h0 = this.hl.clone(); this.f0 = this.hf.clone(); this.o0 = 0.05; this.fl = 0; this.phi = 0; this.fat = new Array(RINGS).fill(0); this.N = Array.from({ length: NECK + 1 }, () => V3()); this.Sd = Array.from({ length: NECK + 1 }, () => V3()); this.look = null; this.nk = 1100; this.wp = V3(); this.wf = V3(); this.d = null; this.tp = null;
  }
  set(act) { const n = act ? act.n : ''; if (fresh(this, act)) { this.mix = 0; this.h0.copy(this.hl); this.f0.copy(this.hf); this.o0 = this.op; this.n = n; } this.t = act ? act.t : 0; if (act && act.r !== undefined) this.r = act.r; }
  tick(dt) { this.mix = Math.min(1, this.mix + dt / 0.24); this.fl = Math.max(0, this.fl - dt * 1.5); }
  solve() {}
  flex() { return 0; }
  // the place of one part of him, in the frame of the body that is not there
  matrix(P, out) {
    const W = this.d && this.d.W; if (!W || !this.B.rootMatrix) return false; const b = P.role === 'Head' ? 0 : P.role === 'Neck' ? 0 : P.role === 'Body' ? 7 : P.role.startsWith('Ring') ? 5 + (+P.role.slice(4)) : -1; if (b < 0) return false;
    out.copy(_i.copy(this.B.rootMatrix()).invert()).multiply(_w.copy(W.B[b])); if (P.role === 'Neck' && this.op < 0.35) out.scale(_a.set(0.0004, 0.0004, 0.0004)); return true;
  }
  at(b, x, y, z, root, out = V3()) { const W = this.d && this.d.W; return W ? out.set(x, y, z).applyMatrix4(W.B[typeof b === 'number' ? b : 0]) : out.copy(this.bs); }
  mouth(root, out = V3()) { return this.at(0, 0, -30, 260, root, out); }
  get head() { return _c.copy(this.bs).add(this.hl); }

  // ================================================================ along the way he has come
  // he lies straight out behind the place, away from (dx, dz)
  lay(g, x, z, dx, dz) { this.tr = []; for (let i = 0; i < NP; i++) { const u = x - dx * GAP * i, v = z - dz * GAP * i; this.tr.push({ x: u, z: v, y: g.zoneZ(u, v), u: this.u - i * GAP }); } this.bf.set(dx, 0, dz); }
  // where his head is to be, from the place his neck comes up at (wp), which way it looks (wf), how far open (wo), his tongues (wt)
  want(g) {
    const T = this.B.time || 0, y = this.B.yaw3 || 0, f = _a.set(Math.sin(y), 0, Math.cos(y)), sx = f.z, sz = -f.x, p = this.wp, d = this.wf, t = this.t, n = this.n, r = this.r, bf = this.bf; this.wt = Math.max(0, Math.sin(T * 1.3)) > 0.86 ? 1 : 0;
    const idle = () => { p.set(f.x * (340 + 46 * Math.sin(T * 0.7)) + sx * 95 * Math.sin(T * 0.93), 560 + 36 * Math.sin(T * 1.37), f.z * (340 + 46 * Math.sin(T * 0.7)) + sz * 95 * Math.sin(T * 0.93)); if (this.look) d.copy(this.look).sub(this.bs).sub(p); else d.set(f.x * 1300, -260, f.z * 1300); const l = Math.hypot(d.x, d.z) || 1; d.set(d.x / l, clamp(d.y / l, -0.7, 0.3), d.z / l).normalize(); this.wo = 0.05 + 0.07 * Math.max(0, Math.sin(T * 0.8)); },
      race = (k) => { if (k <= 0) return; const mx = bf.x * 0.86 + f.x * 0.14, mz = bf.z * 0.86 + f.z * 0.14, l = Math.hypot(mx, mz) || 1; p.lerp(_b.set(mx / l * 480, 330 + 34 * Math.sin(T * 5), mz / l * 480), k); d.lerp(_b.set(mx / l, -0.06, mz / l), k).normalize(); this.wo = lerp(this.wo, 0.3, k); },
      to = (x, up, s, k) => p.lerp(_b.set(f.x * x + sx * s, up, f.z * x + sz * s), ez(k)), dir = (h, v, k) => d.lerp(_b.set(f.x * h, v, f.z * h), ez(k)).normalize(), floor = (l) => { const u = this.bs.x + f.x * l, w = this.bs.z + f.z * l; return g.zoneZ(u, w) - this.bs.y; };
    // up and back; and down on the place, jaws first; and up again
    const strike = (z, back, up, hit, off) => { to(back, up, 0, z / 0.5); dir(0.94, -0.3, z / 0.5); this.wo = lerp(this.wo, 0.95, ez((z - 0.1) / 0.4)); if (z > hit - 0.16) { const k = clamp((z - hit + 0.16) / 0.16, 0, 1), q = k * k; p.lerp(_b.set(f.x * r, floor(r) + 118, f.z * r), q); p.y += 150 * Math.sin(q * Math.PI); dir(0.5, -0.86, q); this.wo = 1; } if (z > hit) { const q = z - hit; this.wo = q < 0.05 ? 1 - q * 19 : 0.06; p.y -= 26 * Math.exp(-q * 9); p.x += sx * 12 * Math.sin(q * 44) * Math.exp(-q * 6); p.z += sz * 12 * Math.sin(q * 44) * Math.exp(-q * 6); } if (z > off) { const k = ez((z - off) / 0.42), px = p.x, py = p.y, pz = p.z, dx = d.x, dy = d.y, dz = d.z; idle(); p.set(lerp(px, p.x, k), lerp(py, p.y, k) + 120 * Math.sin(k * Math.PI), lerp(pz, p.z, k)); d.set(lerp(dx, d.x, k), lerp(dy, d.y, k), lerp(dz, d.z, k)).normalize(); } };
    idle(); race(sm(820, 1500, this.sp)); this.fat.fill(0); const lump = (c, w, a) => { for (let i = 0; i < 12; i++) this.fat[i] = Math.max(this.fat[i], a * Math.exp(-(((i - c) / w) ** 2))); };
    if (n === 'snap' || n === 'snapb') { const j = t > 0.4 && t < 0.72 ? 4 * Math.sin(T * 60) : 0; strike(t, 20, 720, 0.88, 1.06); p.x += sx * j; p.z += sz * j; }
    else if (n === 'spit') { const k = this.r | 0, e = 0.7 + 0.14 * k; to(60, 800, 0, t / 0.55); dir(0.9, 0.42, t / 0.55); this.wo = 0.2; if (t < 0.72) lump(lerp(10, -1, clamp((t - 0.05) / 0.62, 0, 1)), 1.5, 0.3); let c = 0; for (let i = 0; i < k; i++) { const q = t - 0.7 - 0.14 * i; if (q > -0.06) c = Math.max(c, q < 0 ? 1 + q / 0.06 : Math.exp(-q * 15)); } p.x += f.x * 120 * c; p.z += f.z * 120 * c; p.y -= 40 * c; this.wo = 0.3 + 0.7 * c; this.wt = 0; if (t > e + 0.12) { const q = ez((t - e - 0.12) / 0.4), px = p.x, py = p.y, pz = p.z; idle(); p.set(lerp(px, p.x, q), lerp(py, p.y, q), lerp(pz, p.z, q)); } }
    else if (n === 'coil') { if (t < 1) race(1); else strike(t - 1, 30, 760, 0.5, 0.72); }
    else if (n === 'gulp') { const o = ez((t - 0.1) / 0.45); to(230, 520, 0, t / 0.5); dir(1, -0.13, t / 0.5); this.wo = Math.max(this.wo, o); if (t > 0.55 && t < 3) { p.y += 8 * Math.sin(T * 31); p.x += sx * 7 * Math.sin(T * 27); p.z += sz * 7 * Math.sin(T * 27); this.wo = 1; this.wt = 1; } if (t >= 3) { const q = t - 3; this.wt = 0; this.wo = q < 0.07 ? 1 - q * 13 : 0.05; const b = Math.sin(clamp(q / 0.36, 0, 1) * Math.PI); p.x -= f.x * 170 * b; p.z -= f.z * 170 * b; p.y += 80 * b; if (this.r > 0) { if (q < 0.36) lump(lerp(0, 4, q / 0.36), 1.3, 0.34); else { lump(lerp(4, -1, (q - 0.36) / 0.14), 1.3, 0.34); const c = q > 0.5 ? Math.exp(-(q - 0.5) * 7) : 0; this.wo = q > 0.46 ? Math.max(0.05, Math.min(1, c * 1.5)) : 0.05; p.x += f.x * 170 * c; p.z += f.z * 170 * c; } } else lump(lerp(0, 13, q / 1.1), 1.4, 0.3 * (1 - q)); } }
    else if (n === 'hunt') { /* low along the floor after you, his jaws going (r: when the next bite falls, in hundredths) */ race(ez(t / 0.4)); const q = t - r / 100, o = q < 0 ? ez((q + 0.42) / 0.3) : q < 0.05 ? 1 - q * 19 : 0.06, l = q < -0.12 ? 0 : q < 0 ? 1 + q / 0.12 : Math.exp(-q * 7); this.wo = Math.max(0.12, o); p.x += bf.x * 210 * l; p.z += bf.z * 210 * l; p.y += 110 * ez((q + 0.4) / 0.24) * (1 - l) * (q < 0.3 ? 1 : 0) - 120 * l; d.y -= 0.3 * l; d.normalize(); this.wt = 0; }
    else if (n === 'tail') { to(140, 690, 0, t / 0.4); dir(0.93, -0.3, t / 0.4); this.wo = 0.4; }
    else if (n === 'roar' || (n === 'enter' && t > 2.3)) { const z = n === 'enter' ? t - 2.3 : t; to(170, 380, 0, z / 0.35); this.wo = 0.05; if (z > 0.36) { const k = (z - 0.36) / 0.22; to(-40, 840, 0, k); dir(0.93, 0.36, k); this.wo = ez(k); const j = sm(0.2, 0.5, z - 0.36); p.x += sx * 74 * Math.sin(T * 17) * j; p.z += sz * 74 * Math.sin(T * 17) * j; this.wt = 1; } if (n === 'roar' && z > 1.35) { const q = ez((z - 1.35) / 0.35), px = p.x, py = p.y, pz = p.z; idle(); p.set(lerp(px, p.x, q), lerp(py, p.y, q), lerp(pz, p.z, q)); this.wo = lerp(1, this.wo, q); } }
    else if (n === 'burn') { /* the light has got him (rules_glim.js): up, as high as he goes, and he stays so */ to(-60, 900, 0, t / 0.4); dir(0.7, 0.7, t / 0.4); this.wo = Math.min(1, t * 3); this.wt = 1; const j = 90 * Math.max(0, 1 - t / 1.3); p.x += sx * j * Math.sin(T * 24); p.z += sz * j * Math.sin(T * 24); }
    // the light on him, or a comb of crystal in his side: away from it, and a hiss; no more than that
    if (this.fl > 0) { const k = Math.sin(this.fl * Math.PI) ** 0.7; p.x += -f.x * 150 * k + sx * 70 * k * Math.sin(T * 30); p.z += -f.z * 150 * k + sz * 70 * k * Math.sin(T * 30); p.y += 60 * k; this.wo = Math.max(this.wo, 0.75 * k); }
  }

  // ================================================================ every machine, every frame
  frame(g, x, z, dt) {
    const bs = this.bs.set(x, g.zoneZ(x, z), z), q = this.tr[0], d = q ? Math.hypot(x - q.x, z - q.z) : 1e9; if (d > 1100) { const l = Math.hypot(this.bf.x, this.bf.z) || 1; this.lay(g, x, z, (this.nd ? this.nd[0] : this.bf.x / l), (this.nd ? this.nd[1] : this.bf.z / l)); this.nd = null; this.hs = null; } else { let p = this.tr[0], l = d; while (l > GAP) { const k = GAP / l, X = p.x + (x - p.x) * k, Z = p.z + (z - p.z) * k; this.u += GAP; p = { x: X, z: Z, y: g.zoneZ(X, Z), u: this.u }; this.tr.unshift(p); l -= GAP; } if (this.tr.length > NP) this.tr.length = NP; }
    if (this.px !== undefined && dt > 0) { const v = Math.min(4000, Math.hypot(x - this.px, z - this.pz) / dt); this.sp += (v - this.sp) * Math.min(1, dt * 9); } this.px = x; this.pz = z; { const p = this.tr[Math.min(5, this.tr.length - 1)], l = Math.hypot(x - p.x, z - p.z); if (l > 40) this.bf.set((x - p.x) / l, 0, (z - p.z) / l); }
    this.want(g); const k = 1 - ez(this.mix), hd = this.hl, hf = this.hf; { const s = this.n ? 1 : Math.min(1, dt * 7); _b.copy(this.wp).lerp(this.h0, k); if (s >= 1) hd.copy(_b); else hd.lerp(_b, Math.max(s, k > 0 ? 1 - k : 0)); _b.copy(this.wf).lerp(this.f0, k).normalize(); hf.lerp(_b, this.n ? 1 : Math.min(1, dt * 9)); if (hf.lengthSq() < 0.01) hf.set(0, 0, 1); hf.normalize();
    /* (NOTES 555) and his head has a weight: it goes a little past where he throws it, and comes back */ { const H = this.hs || (this.hs = [{}, {}, {}, {}, {}, {}]); hd.set(follow(H[0], hd.x, dt, 4, 0.5, 1.6), follow(H[1], hd.y, dt, 4, 0.5, 1.6), follow(H[2], hd.z, dt, 4, 0.5, 1.6)); _a.set(follow(H[3], hf.x, dt, 3.6, 0.55, 1.5), follow(H[4], hf.y, dt, 3.6, 0.55, 1.5), follow(H[5], hf.z, dt, 3.6, 0.55, 1.5)); if (_a.lengthSq() > 0.04) hf.copy(_a).normalize(); }
    this.op = lerp(this.wo, this.o0, k); this.out += ((this.wt || 0) - this.out) * Math.min(1, dt * 10); }
    const D = this.d; if (!D) return; const W = D.W, N = this.N, S = this.Sd, bf = this.bf, r = RAD * 0.96, hx = x + hd.x, hy = bs.y + hd.y, hz = z + hd.z, l = hd.length(), a0 = clamp(l * 0.62, 260, 620), a1 = clamp(l * 0.6, 240, 520);
    /* the neck: up off the floor the way he is going, and into his head from behind it */ for (let i = 0; i <= NECK; i++) { const t = i / NECK, q = 1 - t, c0 = q * q * q, c1 = 3 * q * q * t, c2 = 3 * q * t * t, c3 = t * t * t; N[i].set(c0 * x + c1 * (x + bf.x * a0) + c2 * (hx - hf.x * a1) + c3 * hx, c0 * (bs.y + r) + c1 * (bs.y + r + 16) + c2 * (hy - hf.y * a1 + 40) + c3 * hy, c0 * z + c1 * (z + bf.z * a0) + c2 * (hz - hf.z * a1) + c3 * hz); }
    /* and which way is his side all the way up it: as it was on the floor, and level with the world at his head, with what twist that takes spread over it */ let nk = 0; S[0].set(bf.z, 0, -bf.x); for (let i = 1; i <= NECK; i++) { const t = _a.copy(N[Math.min(NECK, i + 1)]).sub(N[i - 1]).normalize(); nk += N[i].distanceTo(N[i - 1]); const s = S[i].copy(S[i - 1]); s.addScaledVector(t, -s.dot(t)); if (s.lengthSq() < 1e-4) s.set(bf.z, 0, -bf.x); s.normalize(); } this.nk = nk;
    { const h = _b.set(hf.z, 0, -hf.x); if (h.lengthSq() < 1e-4) h.copy(S[NECK]); h.normalize(); const e = S[NECK], cr = _c.crossVectors(e, h).dot(hf), an = Math.atan2(cr, e.dot(h)); this.phi += wrap(an - this.phi); if (Math.abs(this.phi) > 4.2) this.phi = an; for (let i = 1; i <= NECK; i++) { const t = _a.copy(N[Math.min(NECK, i + 1)]).sub(N[i - 1]).normalize(); S[i].applyAxisAngle(t, this.phi * ez(i / NECK)); } W.sd.copy(h); }
    /* the rest of him, along the floor: humps that stay where they are while he goes through them */ const T = W.T, Q = W.S; T.length = 0; Q.length = 0; for (let i = NECK - 1; i > 0; i--) { T.push(N[i]); Q.push(S[i]); }
    const Lg = LEN - nk, R = this.R || (this.R = []), pv = this.tail(Lg), u0 = this.u + (this.tr.length ? Math.hypot(x - this.tr[0].x, z - this.tr[0].z) : 0); for (let i = 0; i < this.tr.length; i++) { const p = this.tr[i], s = u0 - p.u, w = R[i] || (R[i] = { p: V3(), s: V3(), h: 0, r: 0 }), th = thick((nk + s) / (STEP * SC) - 1), hu = HUMP * (0.5 - 0.5 * Math.cos(p.u / LAM * TAU)) * sm(130, 760, s) * (1 - sm(Lg - 1000, Lg - 380, s)); w.r = RAD * th; w.p.set(p.x, p.y + RAD * 0.96 * th + hu, p.z); if (pv && s > pv.s) { const e = s - pv.s, a = pv.a + pv.th * ez(e / 420), k = pv.w * ez(e / 260); w.p.lerp(_b.set(pv.x + Math.sin(a) * e, p.y + RAD * 0.96 * th + pv.up * ez(e / 500), pv.z + Math.cos(a) * e), k); } w.h = w.p.y - p.y; }
    this.nR = this.tr.length; for (let i = 0; i < this.nR; i++) { const a = R[Math.max(0, i - 1)].p, b = R[Math.min(this.nR - 1, i + 1)].p, s = R[i].s.set(a.z - b.z, 0, b.x - a.x); if (s.lengthSq() < 1e-3) s.set(bf.z, 0, -bf.x); s.normalize(); T.push(R[i].p); Q.push(s); }
    W.at.set(hx, hy, hz); W.f.copy(hf); W.open = this.op; W.out = this.out; W.fat = this.fat; W.look = this.look; W.pose(bs.y, this.B.time || 0);
  }
  // his tail when it is coming round: from a place on it (s behind his neck), th further round than it lay, up off the floor
  tail(Lg) {
    if (this.n !== 'tail' || !this.tr.length) { this.tp = null; return null; } const t = this.t, sg = this.r > 0 ? 1 : -1, ph = (this.r - sg * 1000) / 100, s = Lg - TAIL; if (!this.tp) { const i = clamp(Math.round(s / GAP), 1, this.tr.length - 2), a = this.tr[i], b = this.tr[Math.min(this.tr.length - 1, i + 12)]; this.tp = { x: a.x, z: a.z, a: Math.atan2(b.x - a.x, b.z - a.z) }; }
    const P = this.tp, a0 = ph - sg * 1.05, a1 = ph + sg * 0.85; P.s = s; P.th = t < 0.55 ? a0 * ez(t / 0.5) : t < 1.0 ? lerp(a0, a1, ez((t - 0.55) / 0.45)) : lerp(a1, 0, ez((t - 1.0) / 0.6)); P.w = t < 0.3 ? ez(t / 0.3) : 1 - ez((t - 1.15) / 0.5); P.up = t < 0.55 ? 300 * ez(t / 0.45) : t < 1.05 ? 300 * (1 - ez((t - 0.55) / 0.14)) : 0; return P;
  }
  // the nearest of him that is down on the floor (no way under it): { d, x, z: which way is out, i }
  touch(x, y, z, pad) {
    let b = null; const see = (p, r, gy) => { if (p.y - r * 0.92 > gy + 178) return; const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), o = r + pad - d; if (o > 0 && (!b || o > b.o) && y < p.y + r * 0.8) b = { o, d, x: d > 1 ? dx / d : 1, z: d > 1 ? dz / d : 0 }; };
    for (let i = 0; i < this.nR; i += 2) { const w = this.R[i]; if (Math.abs(w.p.x - x) < 300 && Math.abs(w.p.z - z) < 300) see(w.p, w.r, w.p.y - w.h); } for (let i = 1; i < NECK; i += 2) { const p = this.N[i]; if (Math.abs(p.x - x) < 300 && Math.abs(p.z - z) < 300) see(p, RAD, this.bs.y); } return b;
  }
  // how far a place is from the skin of him, and where that is
  dist(p, out) { let m = 1e9; const W = this.d && this.d.W; if (!W) return p.distanceTo(this.bs); for (let i = 0; i < W.T.length; i += 3) { const d = p.distanceTo(W.T[i]) - RAD; if (d < m) { m = d; if (out) out.copy(W.T[i]); } } const h = p.distanceTo(W.at) - RAD * 1.15; if (h < m) { m = h; if (out) out.copy(W.at); } return Math.max(0, m); }

  // ---- what is drawn
  dress(scene) { const root = new THREE.Group(); scene.add(root); const self = this, D = (this.d = { root, gone: false }); D.W = new WormBody({ root, g: { player: { pos: V3() } }, get gone() { return D.gone; } }, { rep: REP, s: SC }); D.W.look = V3(); D.W.G.visible = true; void self; return D; }
  get dressed() { return !!this.d; }
  show(on) { if (this.d) this.d.root.visible = on; }
  wear(scene, root, o = {}) {
    const D = this.d || this.dress(scene), W = D.W; if (!W.rig) return true; const u = W.rig.mesh.material.uniforms; if (o.tint) u.uColor.value.setRGB(o.tint[0], o.tint[1], o.tint[2]); const h = u.uHurt; if (h) { const g = o.glow, b = this.fl; if (o.flash) h.value.set(1, 0.96, 0.86, 0.72); else if (b > 0.02) h.value.set(1, 0.86, 0.5, -0.55 * b); else if (g) h.value.set(g[0], g[1], g[2], -g[3]); else h.value.set(0, 0, 0, 0); } return true;
  }
  undress() { const D = this.d; if (!D) return; this.d = null; D.gone = true; D.W.off(); D.root.removeFromParent(); }
  // what he is made of goes to whoever plays his end
  give() { const D = this.d; this.d = null; return D; }
}

// ================================================================== the fight
const rule = (E) => (E.game.descent && E.game.descent.rule) || null, actor = (E) => (E.puppet && E.puppet.actor && E.puppet.actor.isWorm ? E.puppet.actor : null), pose = (n, t, r) => (r === undefined ? { n, t } : { n, t, r }), who = (E, S) => { const L = near(E); return L[(S.n || 0) % Math.max(1, L.length)] || E.game.player; };
const aim = (E, d, r = 3000) => { E.aimAt = E.pos.clone().addScaledVector(d, r); }, to = (E, P, k = 0) => { const v = P.vel || V3(); return V3(P.pos.x + v.x * k - E.pos.x, 0, P.pos.z + v.z * k - E.pos.z); };
// where he may go: a floor with something standing in the middle of it (r0) and a wall round it (r1 for him, R the wall itself); shut: where there is no going through it
const hall = (E) => { const R = rule(E); if (R && R.wormHall) return R.wormHall(); const w = E.wm; return { x: w ? w.x0 : E.pos.x, z: w ? w.z0 : E.pos.z, r0: 0, r1: 2100, R: 0, shut: () => true }; };
// a way through some places, as smooth as he is: every 40 or so
export function lane(P, v, o = {}) { const L = [], n = P.length; for (let i = 0; i < n - 1; i++) { const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n - 1, i + 2)], m = Math.max(1, Math.round(Math.hypot(c[0] - b[0], c[1] - b[1]) / 45)); for (let j = 0; j < m; j++) { const t = j / m, q = [0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)); L.push([q[0], q[1], 0, i + t]); } } L.push([...P[n - 1], 0, n - 1]); for (let i = 1; i < L.length; i++) L[i][2] = L[i - 1][2] + Math.hypot(L[i][0] - L[i - 1][0], L[i][1] - L[i - 1][1]); return { P: L, L: L[L.length - 1][2], u: 0, v: o.v0 || 0, want: v, i: 0, ...o }; }
const along = (W, u) => { const L = W.P; let i = W.i; while (i < L.length - 2 && L[i + 1][2] < u) i++; while (i > 0 && L[i][2] > u) i--; W.i = i; const a = L[i], b = L[i + 1], t = clamp((u - a[2]) / Math.max(1, b[2] - a[2]), 0, 1); return { x: lerp(a[0], b[0], t), z: lerp(a[1], b[1], t), h: Math.atan2(b[0] - a[0], b[1] - a[1]), k: lerp(a[3], b[3], t) }; };
// how far along a way the k-th of the places it was laid through is
const atPlace = (W, k) => { for (const p of W.P) if (p[3] >= k) return p[2]; return W.L; };

const CREEP = { snap: 130, snapb: 130, spit: 110, gulp: 60, tail: 90, roar: 150, coil: 60, enter: 240 };
// ---- the host: where he goes
function glide(E, dt) {
  const G = E.game, R = rule(E), ph = E.phase || 1, w = E.wm || (E.wm = { x: E.pos.x, z: E.pos.z, x0: E.pos.x, z0: E.pos.z, h: E.puppet.yaw3 || 0, v: 0, side: Math.random() < 0.5 ? -1 : 1, sT: 6, nT: 0, sw: 0, hw: 0, way: null }), O = hall(E);
  if (E.enterT > 0 && !w.came) { w.came = true; if (R && R.wormIn) R.wormIn(E, w, crossing); }
  if (w.way) { const W = w.way; W.v += clamp(W.want - W.v, -3600 * dt, 5200 * dt); W.u += W.v * dt; const q = along(W, W.u); w.x = q.x; w.z = q.z; w.h = q.h; w.v = W.v; if (W.tick) W.tick(E, W, q, dt); if (W.u >= W.L - 4) { w.way = null; w.hw = w.h; w.nT = 0; } }
  else {
    const P = G.net.targetOf(E) || G.player, dx = P.pos.x - w.x, dz = P.pos.z - w.z, d = Math.hypot(dx, dz), a0 = Math.atan2(dx, dz); if ((w.sT -= dt) < 0) { w.sT = frandRange(5, 10); if (Math.random() < 0.45) w.side *= -1; }
    const n = E.act ? E.act.n : '', hunt = n === 'hunt', due = E.bossAttack < 0 && E.bossTimer < 1.0 && d > 520, turn = due || hunt || n === 'snap' || n === 'snapb' || n === 'spit' || n === 'gulp'; w.off = Math.abs(wrap(a0 - w.h));
    if ((w.nT -= dt) <= 0) { w.nT = 0.12; const pv = P.vel, wa = hunt && pv ? Math.atan2(dx + pv.x * 0.3, dz + pv.z * 0.3) : turn ? a0 : d > 2000 ? a0 + w.side * 0.35 : a0 + w.side * (Math.PI / 2 + clamp((1200 - d) / 700, -1, 1) * 0.8), T = (E.puppet.actor && E.puppet.actor.tr) || []; let best = 1e9; for (let i = 0; i < 21; i++) { const a = wa + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 0.3; let c = Math.ceil(i / 2) * 0.3 + Math.abs(wrap(a - w.h)) * 0.35; for (const s of [280, 620, 980]) { const h = w.h + clamp(wrap(a - w.h), -s / 460, s / 460), x = w.x + Math.sin((w.h + h) / 2) * s, z = w.z + Math.cos((w.h + h) / 2) * s, r = Math.hypot(x - O.x, z - O.z); if (r > O.r1) c += 1.5 + (r - O.r1) / 160; if (r < O.r0) c += 1.5 + (O.r0 - r) / 160; for (let j = 46; j < T.length; j += 6) if (Math.hypot(T[j].x - x, T[j].z - z) < RAD * 2 + 40) { c += 0.8; break; } } if (c < best) { best = c; w.hw = a; } } }
    const v = hunt ? 1090 + 80 * ph : CREEP[n] !== undefined ? CREEP[n] : 620 + 80 * ph; w.v += clamp(v - w.v, -1500 * dt, 1500 * dt); const om = Math.max(w.v, turn ? 420 : 160) / 440 * dt; w.h += clamp(wrap(w.hw - w.h), -om, om); w.sw += w.v * dt; const h = w.h + (hunt ? 0.2 : 0.42) * Math.cos(w.sw * TAU / 1050); w.x += Math.sin(h) * w.v * dt; w.z += Math.cos(h) * w.v * dt; const r = Math.hypot(w.x - O.x, w.z - O.z) || 1, k = clamp(r, O.r0 ? O.r0 - 50 : 0, O.r1 + 160); w.x = O.x + (w.x - O.x) * k / r; w.z = O.z + (w.z - O.z) * k / r;
  }
  E.pos.set(w.x, G.zoneZ(w.x, w.z) + E.half, w.z); E.vel.set(0, 0, 0); E.collides = false; E.airUp = true; E.grounded = false;
}
// across the floor from one place in the wall, at head height, through whoever is there: the marks for it, laid down so long before he gets there
function crossing(E, W, k0, warn) {
  const u0 = atPlace(W, k0), gid = nextGid(), L = W.L; W.tick = (Z, Y, q) => { if (!Y.mk && Y.u > u0 - 260 - warn * Y.v) { Y.mk = true; const t0 = Math.max(0, (u0 - Y.u) / Math.max(900, Y.v)); for (let u = u0 + 200; u < L - 260; u += 330) { const p = along({ P: Y.P, i: 0 }, u); blow(Z, V3(p.x, 0, p.z), 262, t0 + (u - u0) / Math.max(1500, Y.cross || 2200), 1.1, AMBER, gid); } } if (Y.u > u0 - 500) Y.want = Y.u > L - 900 ? 1100 : Y.cross || 2200; void q; const R = rule(Z); if (R && R.wormPlough) R.wormPlough(Z, Y, u0); };
}
// out through the wall, round behind it, and in again somewhere else
function round(E) {
  const O = hall(E), w = E.wm, P = (E.game.net.targetOf(E) || E.game.player).pos, C = (a, r) => [O.x + Math.sin(a) * r, O.z + Math.cos(a) * r]; if (!O.R) return null; let a1 = null, c1 = 1e9; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU; if (O.shut(a)) continue; const [x, z] = C(a, O.R - 300), d = Math.hypot(x - w.x, z - w.z), c = d + 700 * Math.abs(wrap(Math.atan2(x - w.x, z - w.z) - w.h)) + (crosses(O, w.x, w.z, x, z) ? 4000 : 0); if (c < c1) { c1 = c; a1 = a; } } if (a1 === null) return null;
  const L = []; for (let i = 0; i < 48; i++) { const a = i / 48 * TAU, s = Math.abs(wrap(a) - wrap(a1)); if (O.shut(a) || s < 0.8 || s > 3.0) continue; const [x, z] = C(a, O.R - 260), dx = P.x - x, dz = P.z - z, l = Math.hypot(dx, dz) || 1, m = Math.min(l + 1000, 5200); let e = m; for (let q = 300; q < m; q += 100) { const X = x + dx / l * q, Z = z + dz / l * q; if (Math.hypot(X - O.x, Z - O.z) > O.r1 && q > 900) { e = q; break; } } if (e < 1500 || crosses(O, x, z, x + dx / l * e, z + dz / l * e)) continue; L.push([a, [x + dx / l * e, z + dz / l * e]]); }
  if (!L.length) return null; const [a2, end] = L[Math.floor(Math.random() * L.length)]; return { a1, a2, end };
}
const crosses = (O, x0, z0, x1, z1) => { if (!O.r0) return false; const dx = x1 - x0, dz = z1 - z0, l2 = dx * dx + dz * dz || 1, t = clamp(((O.x - x0) * dx + (O.z - z0) * dz) / l2, 0, 1); return Math.hypot(x0 + dx * t - O.x, z0 + dz * t - O.z) < O.r0 + 40; };
// the way in from behind the wall at a, to a place on the floor: for his coming, and for the second half of the above
export const wayIn = (O, a, end, from) => { const C = (b, r) => [O.x + Math.sin(b) * r, O.z + Math.cos(b) * r]; return [...from, C(a, O.R + 330), C(a, O.R - 260), end]; };

export const WORM_MOVES = {
  // at the place you stand on, or will: once, and later on again and again
  WormSnap(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1; if (S.st === undefined) { S.st = 0; S.n = 0; } const t = T - S.st, HIT = 0.88; if (!S.lock) { if (S.ld === undefined) S.ld = 0.12 + 0.5 * Math.random(); const P = who(E, S), q = to(E, P, S.ld), l = clamp(Math.hypot(q.x, q.z), 330, 1720); S.r = S.r === undefined ? l : S.r + clamp(l - S.r, -3600 * dt, 3600 * dt); aim(E, flat(q)); if (t > 0.42) { S.lock = true; const f = facing(E); S.at = E.pos.clone().addScaledVector(f, S.r); aim(E, f); blow(E, S.at, 245, HIT - t, 1.1, AMBER); G.audio.playAt('S_WormHiss', E.pos, 1, 0.94 + 0.12 * Math.random()); } }
    E.act = pose(S.n % 2 ? 'snapb' : 'snap', t, Math.round(S.r)); if (!S.hit && t > HIT) { S.hit = true; const R = rule(E); G.shakeAt(S.at, 760); if (R && R.wormBite) R.wormBite(S.at, 250); }
    if (S.n < Math.max(2, ph) && t > 1.2 - 0.06 * ph) { S.n++; S.st = T; S.lock = S.hit = false; S.at = null; S.ld = undefined; return; } if (t > 1.5) C.done();
  },
  // a mouthful of crystal, in the air one after another: on you, and round about you. It stands where it lands
  WormSpit(E, dt, C, S) {
    const T = E.bossT, G = E.game, ph = E.phase || 1, n = 5 + 2 * ph, Q = actor(E), R = rule(E); E.act = pose('spit', T, n); if (S.k === undefined) { S.k = 0; S.L = []; G.audio.playAt('S_WormHeave', E.pos, 1.1, 1); } if (T < 0.7 + 0.14 * n) aim(E, flat(to(E, who(E, S), 0.3)));
    while (S.k < n && T > 0.7 + 0.14 * S.k) { const Ps = near(E), P = Ps[S.k % Math.max(1, Ps.length)] || G.player, v = P.vel || V3(), on = S.k < Ps.length || S.k % 3 === 0, ld = on ? 0.95 : S.k % 2 ? 0.75 : 0.2; let at = null; for (let i = 0; i < 9 && !at; i++) { const a = Math.random() * TAU, l = on ? i * 60 : frandRange(340, 860), p = V3(P.pos.x + v.x * ld + Math.cos(a) * l, 0, P.pos.z + v.z * ld + Math.sin(a) * l); if (S.L.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < 300)) continue; at = p; } if (at) { S.L.push(at); const tf = 0.88 + 0.0001 * at.distanceTo(E.pos), from = Q ? Q.mouth(null, V3()) : E.pos.clone(); if (!(R && R.spat && R.spat(E, from, at, tf))) blow(E, at, 200, tf, 0.85, [1, 0.5, 0.72]); G.audio.playAt('S_WormSpit', from, 1.1, 0.92 + 0.16 * Math.random()); } S.k++; }
    if (T > 0.7 + 0.14 * n + 0.5) C.done();
  },
  // a ring round you as fast as he goes, and then into the middle of it. The way out is under him, or by the gap he leaves
  WormCoil(E, dt, C, S) {
    const T = E.bossT, G = E.game, w = E.wm, ph = E.phase || 1, RR = 660; if (!S.on) {
      S.on = true; const P = who(E, S), O = hall(E), v = P.vel || V3(); let cx = P.pos.x + v.x * 0.35, cz = P.pos.z + v.z * 0.35; const d = Math.hypot(cx - O.x, cz - O.z) || 1, k = clamp(d, O.r0 ? O.r0 + RR : 0, O.r1 - RR + 120); cx = O.x + (cx - O.x) * k / d; cz = O.z + (cz - O.z) * k / d; const D = Math.hypot(w.x - cx, w.z - cz); if (Math.hypot(P.pos.x - cx, P.pos.z - cz) > 430 || D < RR + 120) { E.ownNext = 'WormSnap'; E.bossTimer = 0.05; C.done(); return; }
      const al = Math.acos(RR / D), b = Math.atan2(w.x - cx, w.z - cz); let best = null; for (const s of [1, -1]) { const a = b + s * al, x = cx + Math.sin(a) * RR, z = cz + Math.cos(a) * RR, c = Math.abs(wrap(Math.atan2(x - w.x, z - w.z) - w.h)) + (crosses(O, w.x, w.z, x, z) ? 9 : 0); if (!best || c < best.c) best = { c, s, a }; } const pts = [[w.x, w.z], [w.x + Math.sin(w.h) * 150, w.z + Math.cos(w.h) * 150]]; for (let i = 0; i <= 21; i++) { const a = best.a + best.s * i * 0.25; pts.push([cx + Math.sin(a) * RR, cz + Math.cos(a) * RR]); }
      const W = (w.way = lane(pts, 1900, { v0: Math.max(500, w.v) })); S.W = W; S.u = atPlace(W, 2) - 120; S.c = V3(cx, 0, cz); G.audio.playAt('S_WormHiss', E.pos, 1.2, 0.8); }
    aim(E, flat(V3(S.c.x - E.pos.x, 0, S.c.z - E.pos.z))); if (S.t0 === undefined) { E.act = pose('coil', 0); if (S.W.u > S.u) { S.W.want = 2750 + 130 * ph; const tr = (S.W.L - S.W.u) / 2450; S.t0 = T + tr; blow(E, S.c, RR - 125, tr + 0.5, 1.35, AMBER); G.audio.playAt('S_WormCoil', S.c, 1.3, 1); } if (T > 3.5) C.done(); return; }
    const z = T - S.t0; if (z < 0) { E.act = pose('coil', 0.5); return; } if (w.way === S.W) w.way = null; const r = Math.hypot(S.c.x - E.pos.x, S.c.z - E.pos.z); E.act = pose('coil', 1 + z, Math.round(r)); if (!S.hit && z > 0.5) { S.hit = true; const R = rule(E); G.shakeAt(S.c, 1100); if (R && R.wormBite) R.wormBite(S.c, RR - 125); } if (z > 1.15) C.done();
  },
  // his mouth wide open, and everything before it on its way in: run across him. What of the horde he has got comes out again in pieces
  WormGulp(E, dt, C, S) {
    const T = E.bossT, G = E.game, R = rule(E), ph = E.phase || 1; if (!S.on) { S.on = true; S.a = Math.atan2(facing(E).x, facing(E).z); S.eat = 0; G.audio.playAt('S_WormHeave', E.pos, 1.2, 0.8); } const q = to(E, who(E, S)), a = Math.atan2(q.x, q.z); S.a += clamp(wrap(a - S.a), -1, 1) * Math.min(1, dt * (T < 0.55 ? 6 : 0.55)); aim(E, V3(Math.sin(S.a), 0, Math.cos(S.a))); E.act = pose('gulp', T, S.eat);
    if (!S.go && T > 0.5) { S.go = true; G.audio.playAt('S_WormGulp', E.pos, 1.5, 1); } if (T > 0.55 && T < 3 && R && R.wormSuck) S.eat += R.wormSuck(E, dt); if (!S.shut && T > 3.02) { S.shut = true; G.audio.playAt('S_WormSnap', E.pos, 1.4, 0.8); }
    if (S.eat > 0 && !S.out && T > 3.5) { S.out = true; const Q = actor(E), P = who(E, S), from = Q ? Q.mouth(null, V3()) : E.pos.clone(), n = 6 + 2 * ph, d = P.pos.clone().sub(from).normalize(); G.audio.playAt('S_WormSpit', from, 1.4, 0.7); for (let i = 0; i < n; i++) { const b = (i - (n - 1) / 2) * 0.13, v = V3(d.x * Math.cos(b) + d.z * Math.sin(b), d.y + frandRange(-0.03, 0.06), d.z * Math.cos(b) - d.x * Math.sin(b)); G.projectiles.spawn({ hostile: true, pos: from.clone(), vel: v.multiplyScalar(frandRange(1250, 1500)), gravity: 0, damage: E.attackDamage * 0.4, splash: 0, life: 3.4, kind: 'Stone', color: [0.7, 0.55, 0.4], radius: 24 }); } }
    if (T > (S.eat > 0 ? 4.1 : 3.8)) C.done();
  },
  // after you, a little faster than you run, and biting: but he cannot turn as you can, and there is all of him to come round after
  WormHunt(E, dt, C, S) {
    const T = E.bossT, G = E.game, w = E.wm, ph = E.phase || 1, N = 4 + ph; if (S.t0 === undefined) S.t0 = 1.0; if (!S.k && T < 2.8 && Math.hypot(C.To.x, C.To.z) > 1250) S.t0 = Math.max(1.0, T + 0.62); if (!S.on) { S.on = true; S.k = 0; S.at = []; G.audio.playAt('S_WormRoar', E.pos, 1.2, 1.25); } const tb = (k) => S.t0 + (0.62 - 0.03 * ph) * k; while (S.k < N && T > tb(S.k) - 0.56) { const v = Math.max(700, w.v), h = w.h, l = v * 0.56 + 520, at = V3(E.pos.x + Math.sin(h) * l, 0, E.pos.z + Math.cos(h) * l); blow(E, at, 215, tb(S.k) - T, 0.85, AMBER); S.at.push(at); S.k++; }
    let i = 0; while (i < N - 1 && T > tb(i) + 0.2) i++; E.act = pose('hunt', T, Math.round(tb(i) * 100)); aim(E, V3(Math.sin(w.h), 0, Math.cos(w.h))); if ((S.b || 0) < S.at.length && T > tb(S.b || 0)) { const at = S.at[S.b || 0], R = rule(E); S.b = (S.b || 0) + 1; G.audio.playAt('S_WormSnap', at, 0.9, 1.1 + 0.1 * Math.random()); G.shakeAt(at, 420); if (R && R.wormBite) R.wormBite(at, 200); }
    if (T > tb(N - 1) + 0.3) C.done();
  },
  // and the other end of him
  WormTail(E, dt, C, S) {
    const T = E.bossT, G = E.game, Q = actor(E); if (!Q || (S.r === undefined && Q.tr.length < 16)) { C.done(); return; }   /* (NOTES 559) no tail out yet: no blow with it */ if (S.r === undefined) { const P = who(E, S), i = clamp(Math.round((LEN - Q.nk - TAIL) / GAP), 1, Q.tr.length - 14), a = Q.tr[i], b = Q.tr[i + 12], v = P.vel || V3(), px = P.pos.x + v.x * 0.45 - a.x, pz = P.pos.z + v.z * 0.45 - a.z, h = Math.atan2(b.x - a.x, b.z - a.z), ph = clamp(wrap(Math.atan2(px, pz) - h), -2.3, 2.3), sg = Math.abs(ph - 1) < Math.abs(ph + 1) ? 1 : -1; S.r = sg * 1000 + Math.round(ph * 100); S.p = a; const gid = nextGid(); for (let k = 0; k < 5; k++) { const u = k / 4, an = h + ph + sg * lerp(-0.72, 0.68, u), t = 0.55 + 0.45 * (0.2 + 0.62 * u); for (const l of [470, 890]) blow(E, V3(a.x + Math.sin(an) * l, 0, a.z + Math.cos(an) * l), 218, t, 0.9, AMBER, gid); } G.audio.playAt('S_WormHiss', V3(a.x, E.pos.y, a.z), 1, 1.2); }
    aim(E, flat(to(E, who(E, S)))); E.act = pose('tail', T, S.r); if (!S.go && T > 0.55) { S.go = true; const at = V3(S.p.x, E.pos.y, S.p.z); G.audio.playAt('S_SwingBig', at, 1.5, 0.6); G.shakeAt(at, 600); const R = rule(E); if (R && R.wormSweep) R.wormSweep(at, 1100); } if (T > 1.7) C.done();
  },
  // out by one wall, and in by another
  WormBore(E, dt, C, S) {
    const T = E.bossT, G = E.game, w = E.wm, R = rule(E); if (!S.on) { S.on = true; const q = round(E); E.boreAt = G.time + 26; if (!q || !R || !R.wormWall) { E.ownNext = 'WormSnap'; E.bossTimer = 0.05; C.done(); return; } const O = hall(E), P = (a, r) => [O.x + Math.sin(a) * r, O.z + Math.cos(a) * r], s = wrap(q.a2) - wrap(q.a1), n = Math.max(2, Math.round(Math.abs(s) / 0.2)), pts = [[w.x, w.z], [w.x + Math.sin(w.h) * 190, w.z + Math.cos(w.h) * 190], P(q.a1, O.R - 620), P(q.a1, O.R - 60)]; S.k1 = 3; for (let i = 0; i <= n; i++) { const e = Math.min(i, n - i); pts.push(P(q.a1 + s * (i / n), O.R + (e === 0 ? 420 : 640))); } S.k2 = pts.length; pts.push(P(q.a2, O.R - 60), P(q.a2, O.R - 560), q.end); const W = (w.way = lane(pts, 1650, { v0: Math.max(400, w.v), cross: 2150 + 120 * (E.phase || 1) })); S.W = W; S.q = q; crossing(E, W, S.k2, 1.15); const tk = W.tick, u1 = atPlace(W, S.k1), u2 = atPlace(W, S.k2); W.tick = (Z, Y, p, d) => { if (!Y.o1 && Y.u > u1 - 420) { Y.o1 = true; R.wormWall(q.a1, true); } if (Y.u > u1 + 200 && Y.u < u2 - 2600) Y.want = 3300; tk(Z, Y, p, d); if (!Y.o2 && Y.u > u2 - 380) { Y.o2 = true; R.wormWall(q.a2, false); } }; G.audio.playAt('S_WormRoar', E.pos, 1.3, 1.1); }
    E.act = pose('bore', T); aim(E, flat(to(E, who(E, S)))); if (!w.way || w.way !== S.W) C.done(); if (T > 14) { w.way = null; C.done(); }
  },
};
export function wormPick(E, dist, ph, kids, add) {
  const G = E.game, T = G.time, Q = actor(E), P = G.net.targetOf(E) || G.player, d = Math.hypot(P.pos.x - E.pos.x, P.pos.z - E.pos.z), W = Q && Q.nR ? Q.R : null; void dist; let nearTail = false; if (W) for (let i = Math.max(0, Q.nR - 46); i < Q.nR; i += 6) if (Math.hypot(W[i].p.x - P.pos.x, W[i].p.z - P.pos.z) < 820) { nearTail = true; break; }
  /* with his back to you there is less he can do */ const k = E.wm && E.wm.off > 1.9 ? 0.15 : 1; add('WormSnap', (d < 1700 ? 3 : 0.5) * k); add('WormSpit', (d > 700 ? 2.3 : 1) * k); add('WormCoil', d > 800 && d < 2300 ? 2 + 0.4 * ph : 0); add('WormGulp', (d < 2200 ? 1 + (kids > 5 ? 0.8 : 0) : 0.2) * k); add('WormHunt', d > 450 ? (ph > 1 ? 2.6 : 1.5) : 0.6); add('WormTail', nearTail ? 4 : 0); if (!(E.boreAt > T)) add('WormBore', 1.6);
}
// his throat is soft, and it is only to be seen when his mouth is open
export function wormHit(E, dmg, dir, role) { if (role === 'Neck') { E.hitMark = 'crit'; return dmg * 1.5; } return dmg; }

// ---- every machine, every frame
export function wormTick(E, dt) {
  const B = E.puppet, Q = actor(E); if (!Q || E.dead) return; const G = E.game, P = G.player, a = E.act, T = G.time, R = rule(E); E.airUp = true; E.collides = false; E.near = (p, o) => Q.dist(p, o); if (!E.remote) { glide(E, dt); const ph = E.phase || 1; if (ph !== (E.wph || 1)) { E.wph = ph; E.ownNext = 'WormBore'; E.boreAt = 0; } }
  Q.look = P.dead ? null : P.pos; if (!Q.d) return; if (E.wm && E.wm.nd) { Q.nd = E.wm.nd; E.wm.nd = null; } Q.frame(G, E.pos.x, E.pos.z, dt); if (Q.d.W.G) Q.d.W.G.visible = true;
  // no walking through him, where he is down on the floor; and if he is going at a run it hurts
  if (!P.dead) { const y = P.pos.y - 90, c = Q.touch(P.pos.x, y, P.pos.z, 40); if (c) { P.pos.x += c.x * c.o; P.pos.z += c.z * c.o; const v = P.vel.x * c.x + P.vel.z * c.z; if (v < 0) { P.vel.x -= c.x * v; P.vel.z -= c.z * v; } if (Q.sp > 980 && (E.ruT || 0) < T) { E.ruT = T + 0.9; P.receiveDamage(E.attackDamage * 0.5, E, true); P.applyKnockback(V3(c.x * 620, 260, c.z * 620)); } } }
  // drawn in: harder the nearer you are, and hardly at all from the side of him; and if you get there you are bitten
  if (a && a.n === 'gulp' && a.t > 0.55 && a.t < 3) {
    const m = Q.mouth(null, V3()), y = B.yaw3, fx = Math.sin(y), fz = Math.cos(y); if (!P.dead) { const dx = m.x - P.pos.x, dz = m.z - P.pos.z, l = Math.hypot(dx, dz) || 1, c = -(dx * fx + dz * fz) / l; if (l < 2500 && c > 0.35) { const v = 600 * (1 - l / 3100) * sm(0.35, 0.72, c) * sm(0.55, 0.95, a.t) * dt; /* moved, not pushed: your own feet would hold you against a push. Running is a good deal faster */ if (!G.phys.raycast(P.pos, _a.set(dx / l, 0, dz / l), 70)) { P.pos.x += dx / l * v; P.pos.z += dz / l * v; } if (l < 260 && (E.guT || 0) < T) { E.guT = T + 1.2; P.receiveDamage(E.attackDamage * 1.1, E, true); P.vel.set(fx * 900, 520, fz * 900); P.launchedT = 0.3; G.audio.playAt('S_WormSnap', m, 1.2, 1); } } }
    for (let i = 0; i < 4; i++) if (Math.random() < dt * 60) { const an = y + frandRange(-0.8, 0.8), l = frandRange(700, 2300), p = V3(m.x + Math.sin(an) * l, 0, m.z + Math.cos(an) * l); p.y = G.zoneZ(p.x, p.z) + frandRange(20, 420); const v = m.clone().sub(p), t = frandRange(0.45, 0.8); G.fx.add({ mode: 'streak', pos: p, vel: v.divideScalar(t), life: t, size0: 9, size1: 4, stretch: 4, c0: [0.92, 0.9, 1, 0.05], c1: [1, 0.95, 0.85, 0.75], glow: 1.1, tex: 'FX_Spark', kind: 'add' }); }
  }
  // dust off his belly when he is quick; and when he is behind the wall, out of it where he is
  if (Q.sp > 900 && Math.random() < dt * 26) { const w = Q.R && Q.R[Math.floor(Math.random() * Math.min(Q.nR, 90))]; if (w && w.h < 260 && !(R && R.wormHall && Math.hypot(w.p.x - R.wormHall().x, w.p.z - R.wormHall().z) > R.wormHall().R)) G.fx.dust(V3(w.p.x, w.p.y - w.h + 20, w.p.z), [0.56, 0.6, 0.72], 170); }
  if ((E.slT = (E.slT || 0) - dt) <= 0 && Q.sp > 250) { E.slT = clamp(700 / Q.sp, 0.28, 0.9); G.audio.playAt('S_WormSlide', E.pos, clamp(Q.sp / 1500, 0.35, 1.1), 0.85 + 0.25 * Math.random()); }
  if (R && R.wormBehind) R.wormBehind(E, dt);
}
void ICE;
