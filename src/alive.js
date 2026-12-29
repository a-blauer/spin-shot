// (NOTES 555) What keeps a chapter's boss alive under the poses he plays: his eyes stay on whoever he fights, and his weight comes after him.
// The user, of the Mother Mold: "when she just stares foward it kind of breaks immersion a bit. These points of concern should extend to the other bosses too"; and of her movement: "the standard for our bosses".
//   follow    one number after another the way a weight on a spring goes after a hand: a little past it when it stops, and back. r: how much of it goes along at once, so that no blow arrives late
//   Alive     for a body made of channels (bossact.js, boss_*.js): spr says which channels are sprung, and how; eye how far his head can turn. Called at the end of tick(), when the pose is known
//   onto      whom he looks at, on every screen: whoever he is after; for a guest the nearest one
import * as THREE from 'three';
import { foe } from './bosskit.js';

const D2R = Math.PI / 180, TAU = Math.PI * 2, clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _n = new THREE.Quaternion(), _d = new THREE.Vector3();

// f: swings a second; z: how soon it is still (1 at once, 0.5 it goes past and comes back); r: 0 it starts late, 1 with it, 2 ahead of it. turns: it is an angle, and 360 more is the same place
export function follow(S, x, dt, f, z, r, turns = false) {
  if (S.y === undefined || !Number.isFinite(S.y)) { S.x = S.y = x; S.v = 0; return x; }
  if (turns) { const j = Math.round((x - S.x) / 360) * 360; if (j) { S.x += j; S.y += j; } }
  const h = clamp(dt, 0.001, 0.05), w = TAU * f, k1 = 2 * z / w, k3 = r * z / w, k2 = Math.max(1 / (w * w), h * h / 2 + h * k1 / 2, h * k1), xd = (x - S.x) / h; S.x = x;
  S.y += h * S.v; S.v += h * (x + k3 * xd - S.y - k1 * S.v) / k2; return S.y;
}

export class Alive {
  // spr: { channel: [f, z, r, how many of its numbers are angles] }; eye: { h: how high his eyes are, z: how far ahead (the sculpt's cm), yaw, up, down: how far his neck goes (degrees), f: how quick, off: { move: how much he looks while it plays (0 not at all) } }
  constructor(spr, eye) { this.spr = spr; this.eye = { h: 200, z: 0, yaw: 70, up: 30, down: 42, f: 2.6, off: {}, ...eye }; this.S = {}; this.a = {}; this.p = {}; this.w = 1; this.on = false; this.far = 0; }
  // (NOTES 558) an angle as it goes on from where it was: right behind him is behind his left shoulder and behind his right one as well, and his head was on the other side from one frame to the next each time you crossed it
  turned(k, raw, most, dt) { const o = this[k] || (this[k] = { r: raw, y: clamp(raw, -most, most) }); let r = raw + 360 * Math.round((o.r - raw) / 360); if (Math.abs(r) > 235) r -= 360 * Math.sign(r); o.r = r; o.y += clamp(clamp(r, -most, most) - o.y, -460 * dt, 460 * dt); return o.y; }
  // after a jump from one place to another nothing swings
  still() { this.S = {}; }
  springs(C, dt, n = '') {
    if (n === 'die') return; for (const c in this.spr) { const v = C[c]; if (!v) continue; const [f, z, r, turns = 3] = this.spr[c], L = this.S[c] || (this.S[c] = v.map(() => ({}))); for (let j = 0; j < v.length; j++) v[j] = follow(L[j], v[j], dt, f, z, r, j < turns); }
  }
  // A: the actor (A.look: the place in the world he looks at, or null; A.B: whoever has him). P: what his head sits on, from the hip up, each [pitch, yaw, roll] in degrees. hd: his head in the pose, changed here.
  // neck: a long one, from the bottom up, each [channel, how much of the turn it takes, how much of looking up or down]; changed as well
  look(A, dt, P, hd, neck) {
    const E = this.eye, B = A.B, F = B.feet, L = A.look, n = A.n || '', most = E.off[n] ?? 1; this.w += clamp((L && F ? most : 0) - this.w, -dt * 5, dt * 5); if (!F) return; if (L) {
      const s = B.size3 || (B.size3 = B.rootMatrix().getMaxScaleOnAxis() || 1), y = B.yaw3 || 0, dx = L.x - F.x, dz = L.z - F.z, r = Math.hypot(dx, dz); let a = wrap(Math.atan2(dx, dz) - y);
      if (Math.abs(a) > 2.5 && this.far && Math.sign(a) !== this.far) a = this.far * Math.PI; else this.far = Math.sign(a) || 1;   // right behind him: he goes on looking over the shoulder he looked over
      if (!this.on) { this.on = true; this.a = {}; this.p = {}; }
      follow(this.a, a / D2R, dt, E.f, 0.72, 1); follow(this.p, Math.atan2(L.y - (F.y + (E.h + (A.cur && A.cur.rt ? A.cur.rt[2] || 0 : 0)) * s), Math.max(130, r - E.z * s)) / D2R, dt, E.f, 0.8, 1);
    }
    this.miss = undefined; if (this.w < 0.01 || !this.on) return; const a = this.a.y * D2R, p = this.p.y * D2R, cp = Math.cos(p), w = this.w * this.w * (3 - 2 * this.w), on = (e) => _q.multiply(_p.setFromEuler(_e.set(e[0] * D2R, e[1] * D2R, (e[2] || 0) * D2R, 'YXZ'))), dir = () => _d.set(Math.sin(a) * cp, Math.sin(p), Math.cos(a) * cp).applyQuaternion(_n.copy(_q).invert()); _q.identity(); for (const e of P) on(e);
    if (neck) { const y = this.turned('nyw', Math.atan2(dir().x, _d.z) / D2R, 130, dt), pp = clamp(-Math.asin(clamp(_d.y, -1, 1)) / D2R, -E.up, 74); for (const [c, k, q = 0] of neck) { c[1] = lerp(c[1], c[1] * 0.35 + y * k, w); c[0] += w * q * pp; on(c); } } dir();
    // as he would have to turn it on his neck, and as far as that goes
    const yw = this.turned('hyw', Math.atan2(_d.x, _d.z) / D2R, E.yaw, dt), pt = clamp(-Math.asin(clamp(_d.y, -1, 1)) / D2R, -E.up, E.down);
    hd[0] = lerp(hd[0], pt + hd[0] * 0.18, w * 0.85); hd[1] = lerp(hd[1], yw, w); if (hd.length > 2) hd[2] = lerp(hd[2], hd[2] * 0.5 - yw * 0.09, w);
    { const u = hd[0] * D2R, v = hd[1] * D2R; this.miss = Math.acos(clamp(_d.x * Math.sin(v) * Math.cos(u) - _d.y * Math.sin(u) + _d.z * Math.cos(v) * Math.cos(u), -1, 1)) / D2R; }   // what is left between where his face points and where you are, for the tests
  }
}

// whom he keeps his eyes on: where their eyes are
export function onto(E) {
  const G = E.game, N = G.net, L = N && N.ghosts && N.ghosts.size ? [G.player, ...N.ghosts.values()].filter((T) => T && T.pos && !T.dead) : null; let P = G.player;
  if (L) { if (!E.remote) P = foe(E); else { let b = 1e18; for (const T of L) { const q = T.pos.distanceToSquared(E.pos) * (T === E.eyeOn ? 0.6 : 1); if (q < b) { b = q; P = T; } } E.eyeOn = P; } }
  if (!P || !P.pos || P.dead) return null; const v = E.lookAt3 || (E.lookAt3 = new THREE.Vector3()); return v.set(P.pos.x, P.pos.y + 45, P.pos.z);
}
