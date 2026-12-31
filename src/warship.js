// (NOTES 584) The seafolk's own ship, at the end of Gull Harbor. It lay on the bottom for a hundred years; they pulled it up again. It comes down the coast behind its horn, lies off the breakwater and goes to and fro there,
// and from its side come urchins, one after the other, each at where you are by then; and boats. A harbor gun's ball holds its broadside up. When there is nobody left to send, the clam on its side opens; when the pearl
// goes, the ship breaks in two and goes back where it came from.
// The host says when it shoots and where; the rest follows from how long it has been there. Over the wire: ws come | shot [x, y, how long, which gun] | hit [x, y, z] | sunk
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { LOOKS } from './floorlooks.js';
import { splash } from './kin_sea.js';
import { V, R as RR } from './mapkit.js';
import * as S from './props_sea.js';

const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, FLOAT = 118, COME = 15, SWING = 1250, TURN = 46, PORTS = 7, WOOD = [[0.36, 0.28, 0.22], [0.30, 0.24, 0.19], [0.42, 0.34, 0.26], [0.36, 0.5, 0.26]], _v = new THREE.Vector3(), FOAM = [0.93, 0.98, 0.97];
LOOKS[56] = { top: 200, hit(G, H) { const at = H.pos.clone().add(V3(0, 34, 0)), fx = G.fx; G.audio.playAt('S_UrchinHit', H.pos, 1.2, 0.94 + 0.12 * Math.random()); splash(G, H.pos, 0.9); fx.flash(at, [0.95, 0.6, 0.85], H.radius * 1.5, 0.12, true); fx.dust(at, [0.62, 0.62, 0.58], H.radius); for (let i = 0; i < 14; i++) { const a = i * 0.449 + Math.random() * 0.3, v = 420 + 520 * Math.random(); fx.add({ pos: at.clone(), vel: V3(Math.cos(a) * v, 140 + 460 * Math.random(), Math.sin(a) * v), gravity: 1700, life: 0.5 + 0.35 * Math.random(), mode: 'streak', size0: 7, size1: 4, stretch: 26, c0: [0.72, 0.42, 0.66, 1], c1: [0.55, 0.3, 0.5, 0.6], tex: 'FX_Disc', kind: 'sprite' }); } G.shakeAt(at, 200); } };
export class Warship {
  // o: { sea, lane: { x, y0, y1 } the line it goes to and fro on, targets() → the players it may shoot at }
  constructor(Ru, o) {
    this.R = Ru; this.o = o; this.st = 'off'; this.t = 0; this.x = 0; this.y = 0; this.vy = 0; this.yaw = 0; this.shots = []; this.scars = []; this.volT = 6; this.q = 0; const G = (this.G = new THREE.Group()); G.rotation.order = 'YXZ'; G.visible = false; Ru.root.add(G);
    this.H = [0, 1].map((h) => { const Q = new THREE.Group(); Q.rotation.order = 'YXZ'; G.add(Q); Ru.piece(S.warHalf(h), Q); return Q; }); const sail = (k, y, z) => { const Q = new THREE.Group(); Q.position.copy(V(0, y, z).to3()); this.H[k].add(Q); Ru.piece(S.warSail(k), Q); return Q; }; this.sails = [sail(0, -640, 880), sail(1, 300, 1130)];
    this.oar = [-1, 1].map((e) => { const Q = new THREE.Group(); Q.position.set(e * 318, 14, 0); G.add(Q); Ru.piece(S.warOars(e), Q); return { Q, e }; }); const l = Ru.piece(S.warGlow(), this.H[1], 0, 0, 0, 0, 1, 0.9); l.userData.noShadow = true; this.lamps = l; this.pool = [];
  }
  // the place on its side where the clam sits: on the side that looks at the land while it lies there. A group for it
  get mount() { if (!this.mt) { this.mt = new THREE.Group(); this.mt.position.copy(V(372, 30, 74).to3()); this.H[1].add(this.mt); } return this.mt; }
  get here() { return this.st === 'here'; }
  get up() { return this.st === 'come' || this.st === 'here'; }

  // ================================================================ where it is
  move(dt) {
    const L = this.o.lane, x = L.x, m = (L.y0 + L.y1) / 2, w = Math.PI * 2 / TURN, y0 = this.y; if (this.st === 'come') { const u = clamp(this.t / COME, 0, 1), k = 1 - (1 - u) ** 2.1; this.x = x - 3400 * (1 - k) ** 1.5; this.y = m + SWING + 9200 * (1 - k); } else if (this.st === 'here') { this.x = x + 60 * Math.sin(this.t * 0.31); this.y = m + SWING * Math.cos(this.t * w); }
    this.vy = dt > 0 ? (this.y - y0) / dt : 0; const c = this.R.A.c, wx = c[0] + this.x, wz = c[1] + this.y, sea = this.o.sea, hf = sea.h(wx, wz - 900), hb = sea.h(wx, wz + 900), hl = sea.h(wx - 300, wz), hr = sea.h(wx + 300, wz); const lean = this.st === 'come' ? Math.atan2(3400 * 1.5, 9200) * 0.8 * Math.max(0, 1 - this.t / COME) : 0; this.yaw = lean; this.G.position.set(wx, (hf + hb) / 2 + FLOAT, wz); this.G.rotation.set(Math.atan2(hf - hb, 1800) * 0.7 + 0.008 * Math.sin(this.t * 0.7), -lean, Math.atan2(hr - hl, 600) * 0.25 + 0.022 * Math.sin(this.t * 0.83)); this.G.updateMatrixWorld(true);
  }
  // a line against its hull, a long box in its own frame: how far off, or 0
  ray(from, dir) {
    if (!this.up) return 0; const p = this.G.position, c = Math.cos(this.yaw), s = Math.sin(this.yaw), X = from.x - p.x, Z = from.z - p.z, ox = X * c + Z * s, oz = -X * s + Z * c, dx = dir.x * c + dir.z * s, dz = -dir.x * s + dir.z * c; let t0 = 0, t1 = 14000; for (const [o, d, a0, a1] of [[ox, dx, -330, 330], [from.y - p.y, dir.y, -200, 230], [oz, dz, -1300, 1300]]) { if (Math.abs(d) < 1e-6) { if (o < a0 || o > a1) return 0; continue; } let a = (a0 - o) / d, e = (a1 - o) / d; if (a > e) [a, e] = [e, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, e); } return t1 > t0 ? t0 : 0;
  }
  near(at, r) { if (!this.up) return false; const p = this.G.position, c = Math.cos(this.yaw), s = Math.sin(this.yaw), X = at.x - p.x, Z = at.z - p.z; return Math.abs(X * c + Z * s) < 330 + r && Math.abs(-X * s + Z * c) < 1300 + r && Math.abs(at.y - p.y) < 420 + r; }
  // the host: a harbor gun's ball
  hit(at, by) { const K = this.pearl, [x, y] = this.R.loc(at); this.R.cue('ws', ['hit', Math.round(x), Math.round(y), Math.round(at.y)]); this.volT = Math.max(this.volT, 2.6); if (this.q > 0) { this.q = 0; } if (K && K.lit) this.R.hurt(K.T, 5 * (1 + 0.4 * (this.R.D.more || 0)), V3(-1, 0, 0)); void by; }

  // ================================================================ what is told
  cued(kind, m) {
    if (kind !== 'ws') return false; if (!Array.isArray(m)) return true; const R = this.R, g = R.g;
    if (m[0] === 'come') { if (this.st !== 'off') return true; this.st = 'come'; this.t = 0; this.G.visible = true; this.move(0); g.audio.play('S_WarHorn', 1, 1); g.shakeAt(g.player.pos, 120); } else if (m[0] === 'shot') this.shot(+m[1] || 0, +m[2] || 0, clamp(+m[3] || 1.3, 0.4, 3), m[4] | 0); else if (m[0] === 'hit') { const p = V3(R.A.c[0] + (+m[1] || 0), +m[3] || 0, R.A.c[1] + (+m[2] || 0)); this.scar(p); } else if (m[0] === 'sunk') this.sink(true); return true;
  }
  port(i, out) { const k = i % PORTS; return out.copy(V(372, k < 4 ? 260 + k * 250 : -260 - (k - 4) * 250, 40).to3()).applyMatrix4(this.G.matrixWorld); }
  shot(x, y, T, i) {
    const R = this.R, g = R.g, a = this.port(i, V3()), b = R.w(x, y, 20); let m = this.pool.pop(); if (!m) m = R.piece(S.urchin(), R.root); m.visible = true; this.shots.push({ m, a, b, t: 0, T, h: 420 + a.distanceTo(b) * 0.10 }); R.loud('S_WarShot', a, 1.5, rnd(0.93, 1.07));
    const n = V3(1, 0.25, 0); for (let j = 0; j < 8; j++) g.fx.add({ pos: a.clone().addScaledVector(n, 40 + j * 14), vel: V3(rnd(160, 760) * (1 - j / 10), rnd(20, 200), rnd(-90, 90)), drag: 2.4, life: rnd(0.7, 1.4), size0: rnd(50, 90), size1: rnd(150, 260), rot: rnd(0, 360), c0: [0.88, 0.94, 0.95, 0.7], c1: [0.86, 0.92, 0.94, 0], tex: 'FX_Puff', mist: true });
  }
  scar(p) { const R = this.R, g = R.g, q = this.G.worldToLocal(p.clone()); q.x = clamp(q.x, -340, 340); R.loud('S_WarHit', p, 1.5, rnd(0.93, 1.06)); R.chips(p, 14, WOOD, 900, 44); g.fx.dust(p, [0.5, 0.44, 0.36], 300); this.jolt = 1; if (this.scars.length < 5) this.scars.push(q); }
  sink(live) {
    if (this.st === 'break' || this.st === 'gone') return; if (!live) { this.st = 'gone'; this.G.visible = false; return; } this.st = 'break'; this.t = 0; const R = this.R, g = R.g, p = this.G.position.clone(); R.loud('S_WarBreak', p.clone().lerp(g.player.pos, 0.35), 1.8, 1); g.shakeAt(g.player.pos, 700); for (let i = 0; i < 4; i++) { const q = p.clone().add(V3(rnd(-200, 260), 60, (i - 1.5) * 190)); g.fx.explosion(q, 420, [1, 0.72, 0.34], false, false); R.chips(q, 14, WOOD, 1300, 56); } for (const o of this.oar) o.Q.visible = false; for (const s of this.shots) { s.m.visible = false; this.pool.push(s.m); } this.shots = [];
  }

  // ================================================================ the host: its broadside. Every one of it at where whoever it is meant for is by then
  run(dt) {
    if (!this.here) return; this.volT -= dt; const L = this.o.targets(); if (!L.length) return; if (this.volT <= 0 && !(this.q > 0)) { this.volT = rnd(6.6, 8.2); this.q = 6 + Math.min(3, L.length - 1) * 2; this.qt = 0; this.at0 = Math.floor(Math.random() * L.length); this.R.g.audio.playAt && 0; }
    if (this.q > 0 && (this.qt -= dt) <= 0) {
      this.qt = 0.30; const n = --this.q, p = L[(this.at0 + (L.length > 1 ? n : 0)) % L.length], v = p.vel || null, T = 1.42, k = n % 3 === 0 ? 0 : 0.42, lx = v ? clamp(v.x * T * k, -330, 330) : 0, lz = v ? clamp(v.z * T * k, -330, 330) : 0, a = rnd(0, 6.283), r = rnd(20, n % 3 === 0 ? 90 : 230), x = p.pos.x + lx + Math.cos(a) * r, z = p.pos.z + lz + Math.sin(a) * r, [lx0, ly0] = this.R.loc(V3(x, 0, z)); if (!this.o.lands(lx0, ly0)) return;
      const at = this.R.w(lx0, ly0, 0), H = this.R.g.hazards.marker(at, this.R.dmg(1.5), 205, T, [0.95, 0.45, 0.75], 56); if (H) H.label = 'Urchin'; this.R.cue('ws', ['shot', Math.round(lx0), Math.round(ly0), T, n]);
    }
  }

  // ================================================================ every frame
  frame(dt) {
    if (this.st === 'off' || this.st === 'gone') return; const R = this.R, g = R.g, sea = this.o.sea, past = (x) => this.t - dt < x && this.t >= x; this.t += dt; this.jolt = Math.max(0, (this.jolt || 0) - dt * 3);
    if (this.up) {
      this.move(dt); if (this.st === 'come' && this.t >= COME) { this.st = 'here'; this.t = 0; } const w = this.t * 1.5, pull = this.st === 'come' ? 1 : clamp(Math.abs(this.vy) / 120, 0.15, 1); for (const o of this.oar) { o.Q.rotation.y = o.e * 0.26 * pull * Math.sin(w); o.Q.rotation.z = o.e * (-0.02 + 0.16 * pull * Math.max(0, Math.cos(w))); } if (Math.floor(w / 6.283) !== Math.floor((w - dt * 1.5) / 6.283)) R.loud('S_WarDrum', this.G.position, 1.1, 1);
      this.sails.forEach((Q, i) => { Q.rotation.x = 0.05 * Math.sin(this.t * 1.1 + i) - 0.06; Q.scale.set(1, 1, 1 + 0.16 * Math.sin(this.t * 0.9 + i * 2)); }); this.G.rotation.z += 0.03 * this.jolt * Math.sin(this.t * 26);
      if ((this.fo = (this.fo || 0) - dt) <= 0) { this.fo = 0.07; const y = rnd(-1250, 1250), e = Math.random() < 0.72 ? 1 : -1; _v.copy(V(e * (330 - Math.abs(y) * 0.10), y, 0).to3()).applyMatrix4(this.G.matrixWorld); g.fx.add({ pos: V3(_v.x, sea.h(_v.x, _v.z) + 10, _v.z), vel: V3(e * rnd(30, 120), rnd(20, 80), rnd(-30, 30)), drag: 0.8, life: rnd(1.2, 2.2), size0: rnd(60, 100), size1: rnd(180, 300), c0: [...FOAM, 0.5], c1: [...FOAM, 0], tex: 'FX_Puff', mist: true }); }
    } else {
      // in two: the ends come up, and both go down
      const t = this.t, u = ease(t / 2.6), d = Math.max(0, t - 0.5), [B, A] = this.H; B.rotation.x = 0.62 * u; A.rotation.x = -0.50 * ease((t - 0.25) / 3); B.rotation.z = -0.34 * ease(t / 4); A.rotation.z = 0.42 * ease((t - 0.4) / 4); B.position.set(-40 * u, -(60 * u + 30 * d * d + 60 * d), -160 * u); A.position.set(30 * u, -(40 * u + 24 * d * d + 46 * d), 150 * u); this.sails.forEach((Q, i) => { Q.rotation.x = -0.9 * ease((t - 0.2 * i) / 1.5); Q.position.y = (i ? 1130 : 880) * (1 - 0.55 * ease((t - 0.3) / 1.6)); }); this.lamps.visible = t < 2.4 && Math.sin(t * 37) > -0.4;
      if (t < 6.5 && (this.fo = (this.fo || 0) - dt) <= 0) { this.fo = 0.05; const c = this.G.position, y = rnd(-1200, 1200), p = V3(c.x + rnd(-330, 330), 0, c.z + y); p.y = sea.h(p.x, p.z); g.fx.add({ pos: p, vel: V3(rnd(-60, 60), rnd(120, 520), rnd(-60, 60)), gravity: 700, drag: 0.4, life: rnd(1.0, 2.0), size0: rnd(90, 170), size1: rnd(240, 420), c0: [...FOAM, 0.7], c1: [...FOAM, 0], tex: 'FX_Puff', mist: true }); } if (past(1.5) || past(3.0)) R.loud('S_WarSink', this.G.position.clone().lerp(g.player.pos, 0.3), 1.5, 1); if (t > 8) { this.st = 'gone'; this.G.visible = false; }
    }
    // where it has been hit it smokes
    for (const [i, q] of this.scars.entries()) if (Math.random() < dt * 4) { _v.copy(q).applyMatrix4(this.G.matrixWorld); g.fx.add({ pos: _v.clone(), vel: V3(rnd(60, 130), rnd(120, 220), rnd(-24, 24)), drag: 0.06, life: rnd(2.4, 4), size0: rnd(60, 100), size1: rnd(260, 420), rot: rnd(0, 360), rotVel: rnd(-14, 14), c0: [0.26, 0.26, 0.29, 0.42], c1: [0.5, 0.52, 0.55, 0], fadeIn: 0.3, fadeOut: 1.4, tex: 'FX_Smoke' }); void i; }
    this.shots = this.shots.filter((s) => { s.t += dt; const u = clamp(s.t / s.T, 0, 1); s.m.position.lerpVectors(s.a, s.b, u); s.m.position.y += 4 * u * (1 - u) * s.h; s.m.rotation.x += dt * 7; s.m.rotation.z += dt * 4; if ((s.w = (s.w || 0) - dt) <= 0) { s.w = 0.03; g.fx.add({ pos: s.m.position.clone(), vel: V3(0, 0, 0), life: 0.5, size0: 40, size1: 12, c0: [0.86, 0.62, 0.82, 0.6], c1: [0.8, 0.6, 0.8, 0], tex: 'FX_Puff', mist: true }); } if (u < 1) return true; s.m.visible = false; this.pool.push(s.m); return false; });
  }
  state() { return [this.st, Math.round(this.t * 10) / 10]; }
  restore(a) { if (!Array.isArray(a) || a[0] === 'off') return; if (a[0] === 'come' || a[0] === 'here') { this.st = a[0]; this.t = +a[1] || 0; this.G.visible = true; this.move(0); } else this.sink(false); }
}
void RR;
