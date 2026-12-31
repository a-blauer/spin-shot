// (NOTES 584) The seafolk come by sea. A rowing boat is let go far out with a place in it for each of the horde that would have come next; it comes in along a lane, runs up against the quay, and whoever is in it leaps ashore.
// What sinks on the way never lands: a ball from a harbor gun does it in one, and any gun can shoot a boat's side to pieces. Shot one by one they fall out of it, and a boat with nobody left in it goes down by itself.
// Everything about a boat follows from its lane and from how long it has been under way, so every machine has it in the same place. Over the wire (cue 'bt'): go [boat, lane, time], in [boat, who sits where]; that one has
// broken goes with the level's own targets (rules.js set).
import * as THREE from 'three';
import { V3, rnd, clamp } from './rules_journey.js';
import { stance, prop } from './kin.js';
import { splash } from './kin_sea.js';
import * as S from './props_sea.js';

const N = 6, FLOOR = -58, LIFT = 36, HP = 5, ROW = 3.1, RIDES = new Set(['Finling', 'Puffer', 'Eel'])      /* (a Pincher's legs would go through the side: they walk along the bottom, and climb out) */, STANDS = new Set(['Harpooner', 'Sharkman', 'Brinewitch']), WOOD = [[0.42, 0.33, 0.25], [0.33, 0.26, 0.21], [0.46, 0.56, 0.54]], FOAM = [0.93, 0.98, 0.97];
const ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, _v = new THREE.Vector3(), _d = new THREE.Vector3();
export class Boats {
  // o: { lanes: [{ part, from, to, on }], sea, may(lane) → may one come in by it now, part() → the part people are in }
  constructor(Ru, o) {
    this.R = Ru; this.o = o; this.t = 0; this.nextT = 2; this.fill = null; this.flying = [];
    this.L = Array.from({ length: N }, (_, i) => { const G = new THREE.Group(); G.visible = false; Ru.root.add(G); Ru.piece(S.boat(), G); const O = [-1, 1].map((e) => { const Q = new THREE.Group(); Q.position.set(e * 100, 6, 0); G.add(Q); Ru.piece(S.oars(e), Q); return { Q, e }; }), l = Ru.piece(S.boatLamp(), G, 0, 0, 0, 0, 1, 0.45); l.userData.noShadow = true; const T = Ru.target({ x: 0, y: 0, r: 1, h: 1, hp: HP, bulk: true, col: [0.9, 0.86, 0.7] }); T.boat = i; T.st = 1; T.pos.set(0, -1e6, 0); return { i, G, O, l, tgt: T, T: 12, st: 'off', t: 0, crew: [], p: V3(), yaw: 0, v: 0 }; });
  }
  off() { for (const b of this.L) for (const c of b.crew) if (c.E && !c.E.dead && c.E.boat) { c.E.boat = null; c.E.heldT = 0; c.E.collides = true; } }
  busy(b) { return b.st === 'row' || b.st === 'land'; }
  // how many sit in one and are still out on the water
  seated() { let n = 0; for (const b of this.L) if (this.busy(b)) for (const c of b.crew) if (c.E && !c.E.dead && c.E.boat === b) n++; return n; }

  // ================================================================ where one is, t after it was let go
  at(b, t, out = V3()) {
    const l = this.o.lanes[b.lane], [x0, y0] = l.from, [x1, y1] = l.to, L = Math.hypot(x1 - x0, y1 - y0), u = clamp(t / b.T, 0, 1), s = 0.75 * u + 0.25 * (1 - (1 - u) * (1 - u)), w = 130 * Math.sin(u * 8.6 + b.lane) * (1 - u), ux = (x1 - x0) / L, uy = (y1 - y0) / L;
    return out.set(this.R.A.c[0] + x0 + (x1 - x0) * s - uy * w, 0, this.R.A.c[1] + y0 + (y1 - y0) * s + ux * w);
  }
  // and where the middle of it will be in T from now, to fire at
  lead(b, T, out = V3()) { this.at(b, b.st === 'row' ? b.t + T : b.T, out); out.y = this.o.sea.h(out.x, out.z) + 20; return out; }
  seat(b, k, out = V3()) { const [x, y] = S.SEATS[k]; return out.set(x, FLOOR, y).applyMatrix4(b.G.matrixWorld); }

  // ================================================================ the host: who comes by boat
  // a place for the next of the horde: in the boat that is filling, or in a new one; null: this one comes some other way
  want(p) {
    const f = this.fill; if (f && f.st === 'row' && f.crew.length < 8 && f.t < 2.6) return f; this.fill = null; if (this.t < this.nextT) return null; const [px, py] = this.R.loc(p), may = this.o.lanes.map((l, i) => [i, Math.hypot(l.on[0] - px, l.on[1] - py)]).filter(([i, d]) => d < 5200 && this.o.may(this.o.lanes[i]) && !this.L.some((b) => this.busy(b) && b.lane === i)); if (!may.length) return null;
    const n = this.L.filter((b) => this.busy(b)).length, b = this.L.find((q) => q.st === 'off'); if (!b || n >= this.o.most()) return null; may.sort((a, c) => a[1] - c[1]); const lane = may[Math.floor(Math.random() * Math.min(3, may.length))][0], l = this.o.lanes[lane], L = Math.hypot(l.to[0] - l.from[0], l.to[1] - l.from[1]);
    this.nextT = this.t + rnd(3.2, 5.0); this.R.cue('bt', ['go', b.i, lane, Math.round(L / rnd(5.6, 6.3)) / 100]); this.fill = b; return b;
  }
  // it has just been made: may it ride? Then it has its seat. Gives back whether it sits
  take(b, E) {
    const m = E.def.model, free = (k) => !b.crew.some((c) => c.k === k); if (E.ai === 'Flyer' || E.isBoss || E.elite && !RIDES.has(m)) return false; let k = -1; if (RIDES.has(m)) k = [6, 7, 0, 1, 2, 3, 4, 5].find(free) ?? -1; else if (STANDS.has(m)) k = [6, 7].find(free) ?? -1; if (k < 0) return false;
    b.crew.push({ E, id: E.id, k }); E.boat = b; E.emerge = 0; E.collides = false; E.grounded = true; E.heldT = this.R.g.time + 0.3; b.G.updateWorldMatrix(true, false); this.sit(b, b.crew[b.crew.length - 1]); const oar = k < 6 && m !== 'Puffer'; stance(E, oar ? 'row' : 'jeer'); if (oar) prop(E, false); return true;
  }
  sit(b, c) { const E = c.E; this.seat(b, c.k, _v); E.pos.set(_v.x, _v.y + E.feetOffset, _v.z); E.groundY = _v.y; E.vel.set(0, 0, 0); E.grounded = true; E.fallT = 0; }
  // off they go, one after the other: up on to the quay
  land(b) {
    const R = this.R, l = this.o.lanes[b.lane]; let n = 0; for (const c of b.crew.sort((p, q) => q.k - p.k)) { const E = c.E; if (!E || E.dead) continue; let to = null; for (let i = 0; i < 12 && !to; i++) { const a = rnd(0, 6.283), r = 330 * Math.sqrt(Math.random()), p = R.w(l.on[0] + Math.cos(a) * r, l.on[1] + Math.sin(a) * r); if (R.D.openAt(p.x, p.z)) to = p; } to = to || R.w(l.on[0], l.on[1]); c.go = 0.10 + 0.13 * n++; c.to = to; }
  }
  jump(b, c) { const E = c.E, a = E.pos.clone(), B = c.to.clone().add(V3(0, E.half + 4, 0)); E.boat = null; E.collides = false; E.flung = { t: 0, T: 0.62 + a.distanceTo(B) / 2600, a, b: B, H: null }; E.heldT = this.R.g.time + 1; stance(E, 'toss'); prop(E, true); this.flying.push(E); this.R.g.audio.playAt('S_FinYell', a, 0.7, rnd(0.92, 1.12)); }

  // ================================================================ what is told
  cued(kind, m) {
    if (kind !== 'bt') return false; if (!Array.isArray(m)) return true; const b = this.L[m[1] | 0]; if (!b) return true;
    if (m[0] === 'go') this.go(b, m[2] | 0, +m[3] || 12, 0); else if (m[0] === 'in' && !this.R.host && Array.isArray(m[2])) b.ids = m[2].slice(0, 8); return true;
  }
  go(b, lane, T, t) { if (!this.o.lanes[lane]) return; b.lane = lane; b.T = clamp(T, 4, 40); b.t = t; b.st = 'row'; b.crew = []; b.ids = null; b.told = false; b.sk = 0; b.tip = 0; b.G.visible = true; b.G.rotation.set(0, 0, 0); b.wasT = undefined; b.slow = false; this.whole(b); this.place(b, 0); b.yaw0 = b.yaw; }
  whole(b) { const T = b.tgt; T.st = 0; T.hp = T.hp0 = HP * (1 + 0.4 * (this.R.D.more || 0)); T.shut = false; }
  // everyone: it has come apart
  broke(i, live) {
    const b = this.L[i]; if (!b || !this.busy(b)) return; const R = this.R, g = R.g; b.st = 'sink'; b.sk = 0; b.tip = rnd(-1, 1) > 0 ? 1 : -1; if (this.fill === b) this.fill = null; if (!live) { this.gone(b); return; }
    const at = b.p.clone(); at.y += 30; R.loud('S_BoatBreak', at, 1.5, rnd(0.94, 1.06)); this.column(at, 1); R.chips(at, 16, WOOD, 980, 40); g.shakeAt(at, 520);
    for (const c of b.crew) { const E = c.E; if (!E || E.dead) continue; E.boat = null; if (!R.host) continue; const dir = V3(E.pos.x - at.x, 160, E.pos.z - at.z).normalize(); E.heldT = 0; E.collides = true; E.lastHitExplosive = true; R.smash(E, 9, dir, b.by || null); if (!E.dead) E.kill(b.by ? null : g.player, false); } b.by = null;
  }
  gone(b) { b.st = 'off'; b.G.visible = false; b.crew = []; if (b.tgt) b.tgt.st = 1; }
  // a column of water where something heavy has gone in
  column(at, k = 1) {
    const g = this.R.g, y = this.o.sea.h(at.x, at.z); splash(g, V3(at.x, y, at.z), 2.2 * k); if (at.distanceToSquared(g.camera.position) > 1.6e8) return;
    for (let i = 0; i < 15; i++) { const a = rnd(0, 6.283), r = rnd(0, 90) * k; g.fx.add({ pos: V3(at.x + Math.cos(a) * r, y + 10, at.z + Math.sin(a) * r), vel: V3(Math.cos(a) * rnd(30, 190) * k, rnd(620, 1650) * Math.sqrt(k), Math.sin(a) * rnd(30, 190) * k), gravity: 1750, drag: 0.2, life: rnd(0.9, 1.7), size0: rnd(80, 150) * k, size1: rnd(190, 330) * k, rot: rnd(0, 360), rotVel: rnd(-90, 90), c0: [...FOAM, 0.85], c1: [...FOAM, 0], fadeOut: 0.6, tex: 'FX_Puff', mist: true }); }
    for (let i = 0; i < 10; i++) { const a = i * 0.628 + rnd(0, 0.4), v = rnd(260, 620) * k; g.fx.add({ pos: V3(at.x + Math.cos(a) * 80 * k, y + 8, at.z + Math.sin(a) * 80 * k), vel: V3(Math.cos(a) * v, rnd(20, 90), Math.sin(a) * v), drag: 2.2, life: rnd(0.8, 1.4), size0: rnd(70, 110) * k, size1: rnd(170, 260) * k, c0: [...FOAM, 0.6], c1: [...FOAM, 0], tex: 'FX_Puff', mist: true }); }
  }

  // ================================================================ shot at: its side is a box, turned the way it goes. Gives back { T, t }
  ray(from, dir, max) {
    let best = null; for (const b of this.L) { if (!this.busy(b) || !b.tgt || b.tgt.st !== 0) continue; _v.copy(from).sub(b.p); if (_v.dot(dir) > 420) continue; const c = Math.cos(b.yaw), s = Math.sin(b.yaw), ox = _v.x * c + _v.z * s, oz = -_v.x * s + _v.z * c, dx = dir.x * c + dir.z * s, dz = -dir.x * s + dir.z * c, oy = _v.y; let t0 = 0, t1 = max;
      for (const [o, d, h0, h1] of [[ox, dx, -92, 92], [oy, dir.y, -80, 10], [oz, dz, -295, 285]]) { if (Math.abs(d) < 1e-6) { if (o < h0 || o > h1) { t1 = -1; break; } continue; } let a = (h0 - o) / d, e = (h1 - o) / d; if (a > e) [a, e] = [e, a]; t0 = Math.max(t0, a); t1 = Math.min(t1, e); } if (t1 >= t0 && t0 > 0 && (!best || t0 < best.t)) best = { T: b.tgt, t: t0, b }; } return best;
  }
  near(at, r) { return this.L.filter((b) => this.busy(b) && Math.hypot(b.p.x - at.x, b.p.z - at.z) < r + 150 && Math.abs(b.p.y - at.y) < r + 120); }

  // ================================================================ every frame
  place(b, dt) {
    const sea = this.o.sea, p = this.at(b, b.t, _d), q = this.at(b, Math.min(b.T, b.t + 0.12), _v), gone = Math.hypot(q.x - p.x, q.z - p.z); if (gone > 2) { const w = Math.atan2(q.x - p.x, -(q.z - p.z)); b.yaw = b.yaw === undefined || !dt ? w : b.yaw + Math.atan2(Math.sin(w - b.yaw), Math.cos(w - b.yaw)) * Math.min(1, dt * 4); }
    const c = Math.cos(b.yaw), s = Math.sin(b.yaw), hs = (u, v) => sea.h(p.x + u * c - v * s, p.z + u * s + v * c), h0 = hs(0, 0), hf = hs(0, -230), hb = hs(0, 230), hl = hs(-90, 0), hr = hs(90, 0), sk = b.sk || 0; b.p.set(p.x, h0 * 0.4 + (hf + hb) * 0.3 + LIFT - sk, p.z); b.G.position.copy(b.p); const pull = b.st === 'row' ? 0.022 * Math.sin(this.t * ROW - 0.7) : 0;
    b.G.rotation.order = 'YXZ'; b.G.rotation.y = -b.yaw; b.G.rotation.x = Math.atan2(hf - hb, 460) * 0.8 + pull + (b.nose || 0); b.G.rotation.z = Math.atan2(hr - hl, 180) * 0.45 + (b.roll || 0); b.G.updateMatrixWorld(true);
  }
  boat(b, dt) {
    const R = this.R, g = R.g, t0 = b.t; b.t += dt; const past = (x) => t0 < x && b.t >= x, far = b.p.distanceToSquared(g.camera.position);
    if (b.st === 'row') {
      b.roll = 0; b.nose = 0; this.place(b, dt);
      // the oars: in, through, out and back, in time with whoever pulls them
      const w = this.t * ROW, u = Math.sin(w), up = Math.max(0, Math.cos(w)); for (const o of b.O) { o.Q.rotation.y = o.e * 0.46 * u; o.Q.rotation.z = o.e * (-0.10 + 0.24 * up); } if (Math.floor(w / 6.283) !== Math.floor((w - dt * ROW) / 6.283) && far < 1.4e7) R.loud('S_Oars', b.p, 0.5, rnd(0.94, 1.06));
      if (far < 6.4e7 && (b.fo = (b.fo || 0) - dt) <= 0) { b.fo = 0.05; for (const e of [-1, 1]) { _v.set(e * 60, 0, -270).applyMatrix4(b.G.matrixWorld); const y = this.o.sea.h(_v.x, _v.z), c = Math.cos(b.yaw), s = Math.sin(b.yaw); g.fx.add({ pos: V3(_v.x, y + 6, _v.z), vel: V3(c * e * rnd(60, 190) + s * rnd(120, 340), rnd(120, 300), s * e * rnd(60, 190) - c * rnd(120, 340)), gravity: 900, life: rnd(0.4, 0.8), size0: rnd(8, 18), size1: 4, c0: [...FOAM, 0.95], c1: [...FOAM, 0.2], tex: 'FX_Disc' }); } }
      // who sits in it
      if (!R.host && b.ids && !b.crew.length) b.crew = b.ids.map((id, i) => ({ id: id[0], k: id[1] | 0, E: null, i })); let alive = 0, all = b.crew.length > 0; for (const c of b.crew) { if (!c.E && !R.host) c.E = g.enemies.find((E) => E.id === c.id) || null; const E = c.E; if (!E) { alive++; continue; } if (E.dead || E.remove) { if (!c.over) { c.over = true; const p = E.pos.clone(); splash(g, p.setY(this.o.sea.h(p.x, p.z)), 1.0); } continue; } alive++; if (E.stance && E.stance.n === 'row') E.stance.t = w; if (R.host) { E.heldT = g.time + 0.3; E.collides = false; this.sit(b, c); } else { this.seat(b, c.k, _v); E.netPos.set(_v.x, _v.y + E.feetOffset, _v.z); E.pos.copy(E.netPos); } }
      if (R.host && !b.told && (b.crew.length >= 8 || b.t > 2.7)) { b.told = true; if (this.fill === b) this.fill = null; if (!b.crew.length) { this.gone(b); return; } R.cue('bt', ['in', b.i, b.crew.map((c) => [c.id, c.k])]); } if (all && !alive && (R.host ? b.told : true)) { b.st = 'sink'; b.sk = 0; b.slow = true; b.tip = b.i % 2 ? 1 : -1; if (b.tgt) b.tgt.st = 1; return; }
      if (b.t >= b.T) { b.st = 'land'; b.t = 0; R.loud('S_BoatLand', b.p, 1.2, rnd(0.94, 1.05)); const n = V3(Math.sin(b.yaw), 0, -Math.cos(b.yaw)), at = b.p.clone().addScaledVector(n, 320); splash(g, at, 1.4); R.chips(at.setY(b.p.y + 40), 5, WOOD, 420, 24); if (R.host) this.land(b); }
    } else if (b.st === 'land') {
      const k = Math.exp(-b.t * 3.2); b.nose = 0.10 * k * Math.cos(b.t * 9); b.roll = 0.05 * Math.sin(b.t * 3.1) * Math.exp(-b.t); const T = b.t; b.t = b.T; this.place(b, dt); b.t = T; for (const o of b.O) { o.Q.rotation.y += (0.5 * o.e - o.Q.rotation.y) * Math.min(1, dt * 5); o.Q.rotation.z += (0.12 * o.e - o.Q.rotation.z) * Math.min(1, dt * 5); }
      if (R.host) for (const c of b.crew) { const E = c.E; if (!E || E.dead || E.boat !== b) continue; if (c.go !== undefined && b.t >= c.go) { this.jump(b, c); continue; } E.heldT = g.time + 0.3; this.sit(b, c); } if (b.t > 2.6) { b.st = 'sink'; b.sk = 0; b.slow = true; b.tip = b.i % 2 ? 1 : -1; if (b.tgt) b.tgt.st = 1; for (const c of b.crew) if (c.E && c.E.boat === b) c.E.boat = null; }
    } else if (b.st === 'sink') {
      b.sk += dt * (b.slow ? 34 + 60 * ease(b.sk / 90) : 150 + b.sk * 1.2); const q = clamp(b.sk / 190, 0, 1), T = b.t; b.roll = (b.tip || 1) * (b.slow ? 0.55 : 1.5) * ease(q); b.nose = (b.slow ? 0.14 : 0.42) * ease(q); b.t = Math.min(b.T, b.wasT ?? T); b.wasT = b.t; this.place(b, 0); b.t = T; if (far < 3e7 && Math.random() < dt * 14 && q < 0.95) { const p = b.p.clone().add(V3(rnd(-150, 150), 0, rnd(-150, 150))); g.fx.add({ pos: V3(p.x, this.o.sea.h(p.x, p.z) + 6, p.z), vel: V3(rnd(-30, 30), rnd(30, 120), rnd(-30, 30)), drag: 0.8, life: rnd(0.7, 1.3), size0: rnd(20, 40), size1: rnd(70, 120), c0: [...FOAM, 0.6], c1: [...FOAM, 0], tex: 'FX_Puff', mist: true }); }
      if (b.sk > 330) { b.slow = false; b.wasT = undefined; this.gone(b); }
    }
    b.l.visible = b.st === 'row' || b.st === 'land'; if (b.l.visible && far < 2.5e8) { _v.set(0, 150, -388).applyMatrix4(b.G.matrixWorld); g.fx.halo(_v, [0.5, 1, 0.92], 150, 0.30, 0.2); }
  }
  frame(dt) {
    this.t += dt; for (const b of this.L) if (b.st !== 'off') this.boat(b, dt);
    if (this.flying.length) this.flying = this.flying.filter((E) => { if (E.dead || E.remove) return false; if (E.flung) return true; stance(E, ''); splash(this.R.g, E.feet ? E.feet() : E.pos, 0.6); return false; });
    // white water round every boat (sea.js)
    const U = this.o.sea.u.rocks.value; let i = this.o.rock0; for (const b of this.L) { if (i > 15) break; if (this.busy(b)) U[i++].set(b.p.x, b.p.z, 96, 0); } while (i < 16) U[i++].set(1e7, 1e7, 0, 0);
  }
  state() { return this.L.filter((b) => b.st === 'row').map((b) => [b.i, b.lane, Math.round(b.t * 100) / 100, b.T, b.crew.map((c) => [c.id, c.k])]); }
  restore(a) { if (!Array.isArray(a)) return; for (const q of a.slice(0, N)) { const b = this.L[q[0] | 0]; if (!b) continue; this.go(b, q[1] | 0, +q[3] || 12, clamp(+q[2] || 0, 0, 40)); if (Array.isArray(q[4])) b.ids = q[4].slice(0, 8); } }
}
